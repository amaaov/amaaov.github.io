# Reconstruct the worked rows and yarn ledger independently from chart symbols.
function check_path(fields)
    technique, work = fields[2:3]
    gx,gy,h,yarn,strands,reserve,limit,w,n = parse.(Int,fields[4:12])
    rows = reverse(reshape(collect(fields[13]) .- '0',w,n),dims=2)
    panels,longest = parse.(Int,fields[15:16])
    carried = zeros(Int,2)
    loops = zeros(Int,2)
    if technique == "Mosaic"
        @assert n == 2max(1,fld(h*gy+10,20))
        slips = reverse(reshape(collect(fields[14]) .== '1',w,n),dims=2)
        for r in 1:2:n
            active = (r ÷ 2) % 2
            @assert slips[:,r] == slips[:,r+1] && rows[:,r] == rows[:,r+1]
            @assert !slips[1,r] && !slips[w,r]
            @assert all(x -> !all(slips[x:x+2,r]),1:w-2)
            for x in 1:w
                if slips[x,r]
                    @assert r > 1 && !slips[x,r-1]
                    @assert rows[x,r] == rows[x,r-1] == 1-active
                    carried[active+1] += 2
                else
                    @assert rows[x,r] == active
                    loops[active+1] += 2
                end
            end
        end
        @assert sum(carried)+sum(loops) == w*n
    else
        @assert panels == maximum(1+count(!=(0),diff(col)) for col in eachcol(rows))
        path = reduce(vcat,[work=="Flat" && iseven(r) ? rows[:,r] : reverse(rows[:,r]) for r in 1:n])
        expected = String[]
        largest = 0
        for c in 0:1
            uses = findall(==(c),path)
            loops[c+1] = length(uses)
            technique == "Intarsia" && continue
            for (a,b) in zip(uses,Iterators.drop(uses,1))
                cld(b,w) > cld(a,w)+1 && continue
                gap = b-a-1
                largest = max(largest,gap)
                carried[c+1] += gap
                for j in 1:fld(gap-1,limit)
                    push!(expected,"$c:$(a+j*limit)")
                end
            end
        end
        @assert largest == longest
        @assert sort(expected) == sort(split(fields[19],',';keepempty=false))
    end
    @assert carried == parse.(Int,split(fields[17],','))
    actual = parse.(Float64,split(fields[18],','))
    @assert actual ≈ (loops*yarn/100 + carried*10/gx)*strands*(100+reserve)/10000
end
