# Run with node tests/samples.mjs | julia --startup-file=no check.jl
function blend(mode, a, b, p)
    target = Dict("Normal" => b, "Lighten" => max(a,b), "Darken" => min(a,b),
        "Difference" => abs(a-b), "Multiply" => a*b÷1000,
        "Screen" => 1000-(1000-a)*(1000-b)÷1000,
        "Stencil" => b ≥ 500 ? a : 0, "Add" => min(a+b,1000))[mode]
    a + fld((target-a)*p,100)
end

function mix(x::UInt32)
    x = (x ⊻ (x >> 16)) * 0x7feb352d
    x = (x ⊻ (x >> 15)) * 0x846ca68b
    x ⊻ (x >> 16)
end

# Regenerate every symbol on the single spiral fixtures from the seed.
function spiral(seed,w,h,n)
    state = foldl((x,c) -> mix(x ⊻ UInt32(c)),seed; init=UInt32(0))
    phase = mix(state)/2.0^32
    function symbol(i,j)
        x = round((2i+1-w)/min(w,h),digits=9)
        y = round((2j+1-h)/min(w,h),digits=9)
        r = hypot(x,y)
        θ = atan(y,x) + 2π*phase
        grain = mix(state ⊻ UInt32(65536j+i))/2.0^32 - 0.5
        dye = θ/π + 1.65r + .052sin(19θ+3r) + .038sin(41θ-r) + .13grain
        floor(Int,1000*mod(dye,1))*n÷1001
    end
    [symbol(i,j) for j=0:h-1 for i=0:w-1]
end

function check_chart(fields)
    _,name,seed = fields
    w,h,d,strands,reserve,pace = parse.(Int,fields[4:9])
    style = fields[10]
    cells,counts = [parse.(Int,split(s,',')) for s in fields[11:12]]
    lengths = parse.(Float64,split(fields[13],','))
    total,minutes = parse.(Float64,fields[14:15])
    @assert length(cells) == w*h*d^2 == sum(counts)
    @assert counts == [count(==(i),cells) for i in 0:length(counts)-1]
    if name == "Tie-dye spiral"
        @assert cells == spiral(seed,w*d,h*d,length(counts))
    end
    diagonal = hypot(1,1)
    front,back,passes = Dict("Cross" => (2diagonal,2,2), "Half cross" => (diagonal,1,1),
        "Upright cross" => (2,diagonal,2), "Straight" => (1,diagonal,1))[style]
    percell = (front+back)/(100d)*strands*(100+reserve)/100
    @assert lengths ≈ counts .* percell
    @assert total ≈ sum(lengths)
    @assert minutes*pace ≈ 60passes*length(cells)
end

function check_weave(fields)
    balls,period = parse.(Int,fields[2:3])
    throws = [parse(Int,c) for c in fields[4]]
    @assert length(throws) == period && sum(throws) == balls*period
    @assert sort(mod.((0:period-1) .+ throws,period)) == collect(0:period-1)
    cols,rows = parse.(Int,fields[5:6])
    grid = reshape(parse.(Int,split(fields[7],',')),cols,rows)
    counts = parse.(Int,split(fields[8],','))
    actual = zeros(Int,length(counts))
    visits = zeros(Int,cols,rows)
    for region in fields[9:end]
        x,y,w,h = parse.(Int,split(region,','))
        for i=x+1:x+w, j=y+1:y+h
            visits[i,j] += 1
            actual[1+grid[i,j]] += 1
        end
    end
    @assert all(==(1),visits) && actual == counts
end

function check_board(fields)
    width,height,total = parse.(Int,fields[2:4])
    matrix = reduce(hcat,[[parse(Int,d) for d in row] for row in fields[5:end]])
    @assert size(matrix) == (width,height)
    for line in Iterators.flatten((eachrow(matrix),eachcol(matrix)))
        n = length(line)
        @assert sum(line)*width == n*total
        @assert sort(mod.((0:n-1) .+ line,n)) == collect(0:n-1)
    end
end

function check_knit(fields)
    w,h,gx,gy,yarn,strands,reserve,pace,cols,rows = parse.(Int,fields[2:11])
    metres,minutes = parse.(Float64,fields[12:13])
    changed,edges,isolated,pairs = parse.(Int,fields[14:17])
    @assert cols == fld(w*gx+5,10) && rows == fld(h*gy+5,10)
    @assert metres ≈ cols*rows*yarn*strands*(100+reserve)/1_000_000
    @assert minutes*pace ≈ 60cols*rows
    a,b = [reshape(parse.(Int,split(s,',')),cols,rows) for s in fields[18:19]]
    transitions(m) = count(!=(0),diff(m,dims=1)) + count(!=(0),diff(m,dims=2))
    @assert changed == count(a .!= b)
    @assert edges == transitions(a) && abs(edges-transitions(b)) ≤ 4changed
    @assert pairs == 2cols*rows-cols-rows
    neighbours = (CartesianIndex(1,0),CartesianIndex(-1,0),CartesianIndex(0,1),CartesianIndex(0,-1))
    lone(i) = all(v -> !checkbounds(Bool,a,i+v) || a[i] != a[i+v],neighbours)
    @assert isolated == count(lone,CartesianIndices(a))
end

include("check_paths.jl")

function check_all(input)
    blends = charts = overlays = boards = palettes = knits = paths = 0
    for line in eachline(input)
        fields = split(line,'\t')
        if fields[1] == "blend"
            a,b,p,result = parse.(Int,fields[3:end])
            @assert result == blend(fields[2],a,b,p)
            blends += 1
        elseif fields[1] == "path"
            check_path(fields)
            paths += 1
        elseif fields[1] == "knit"
            check_knit(fields)
            knits += 1
        elseif fields[1] == "palette"
            pool,size,pinned,sets,orders = parse.(BigInt,fields[2:end])
            available,free = pool-pinned,size-pinned
            @assert sets == binomial(available,free)
            @assert orders == factorial(available) ÷ factorial(available-free)
            palettes += 1
        elseif fields[1] == "board"
            check_board(fields)
            boards += 1
        elseif fields[1] == "weave"
            check_weave(fields)
            overlays += 1
        else
            @assert fields[1] == "chart"
            check_chart(fields)
            charts += 1
        end
    end
    @assert (blends,charts,overlays,boards) == (960,72,24,18)
    @assert palettes == 88 && knits == 8 && paths == 32
    println("Checked $blends blends, $charts charts and $overlays tiled rhythm charts, $boards sum grids and $palettes palette counts, $knits knit charts and $paths yarn paths")
end
check_all(stdin)
