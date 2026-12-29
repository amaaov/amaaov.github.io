# Use the centre of each unpinned control. Extra gestures are off by default.
function readatlas()
    js = """
    import {palette} from './styles.mjs';
    import {axes,extensions} from './blend.mjs';
    for (const name of Object.keys(palette).sort()) {
      const {pins}=palette[name];
      const values=Object.keys(axes).map(k=>k==="tempo"?(pins[k]-60)/120:pins[k]??0.5);
      const extras=Object.keys(extensions).map(k=>pins[k]??0);
      console.log([name,...values,...extras].join('\\t'));
    }
    """
    lines = cd(joinpath(@__DIR__,"../../../demo/sewing_patterns")) do
        readlines(`node --input-type=module -e $js`)
    end
    rows = [split(line,'\t') for line in lines]
    names = first.(rows)
    @assert allunique(names) && issorted(names)
    points = [round(Int,1000*parse(Float64,r[i])) for i in 2:length(first(rows)), r in rows]
    @assert all(x->0<=x<=1000,points)
    names,points
end

distance(a,b) = sum(i->(a[i]-b[i])^2,eachindex(a))
function cluster(points,k)
    # Start near the global mean, then add the farthest uncovered point.
    columns = eachcol(points)
    center(group) = round.(Int,sum(group)/length(group))
    meanpoint = center(columns)
    first = argmin(p->distance(p,meanpoint),columns)
    centers = [collect(first)]
    for _ in 2:k
        push!(centers,argmax(p->minimum(c->distance(p,c),centers),columns))
    end
    for _ in 1:200
        owners = [argmin([distance(c,p) for c in centers]) for p in columns]
        groups = [findall(==(j),owners) for j in 1:k]
        @assert all(!isempty,groups)
        updated = [center(columns[g]) for g in groups]
        if updated == centers
            return [g[argmin([distance(columns[i],c) for i in g])] for (c,g) in zip(centers,groups)], owners
        end
        centers = updated
    end
    error("Unstable clustering")
end

function report()
    names,points = readatlas()
    anchors,owners = cluster(points,5)
    columns = eachcol(points)
    println("genre\tcluster_anchor\tnearest\tdistance2\tfifth_distance2")
    for (i,p) in enumerate(columns)
        distances = [j==i ? typemax(Int) : distance(p,q) for (j,q) in enumerate(columns)]
        nearest = argmin(distances)
        println(join((names[i],names[anchors[owners[i]]],names[nearest],
                      distances[nearest],partialsort!(distances,5)), '\t'))
    end
end

report()
