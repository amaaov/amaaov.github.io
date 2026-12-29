# Recompute the shipped scores from the aggregates using rational arithmetic.
const feeds = ["lastfm","discogs","tagtraum"]
const sources = [feeds; "references"; "profiles"]
const data = [split(line,'\t') for line in readlines(joinpath(@__DIR__,"signals.tsv"))[2:end]]
average(xs) = sum(xs)/length(xs)
score(x) = round(Int,100*x,RoundNearestTiesUp)
fmt(x) = round(Float64(x),digits=3)

function ranks(values)
    keys_sorted = sort(collect(keys(values)),by=k->values[k])
    n = length(keys_sorted)
    @assert n > 1
    result = Dict{String,Rational{Int}}()
    for key in keys_sorted
        first = findfirst(k->values[k]==values[key],keys_sorted)
        last = findlast(k->values[k]==values[key],keys_sorted)
        result[key] = (2n-first-last)//(2n-2)
    end
    result
end

function sample(id)
    rows = filter(r->r[1]==id,data)
    counts = Dict(a=>parse(Int,n) for (_,a,b,n) in rows if isempty(b) && !isempty(a))
    pairs = Dict((a,b)=>parse(Int,n) for (_,a,b,n) in rows if !isempty(b))
    overlap = Dict(k=>0//1 for k in keys(counts))
    weights = Dict{Tuple{String,String},Rational{Int}}()
    for ((a,b),joint) in pairs
        @assert 0 < joint <= min(counts[a],counts[b])
        weight = joint//(counts[a]+counts[b]-joint)
        weights[a,b] = weight
        for k in (a,b)
            overlap[k] = max(overlap[k],weight)
        end
    end
    (;counts, pairs, weights, rare=ranks(counts), isolated=ranks(overlap))
end

function model(sets, names, omit="")
    rare, isolation, trust, gap = [Dict{String,Int}() for _ in 1:4]
    for k in names
        active = [s for s in feeds if s != omit && omit != "recordings" && haskey(sets[s].counts,k)]
        votes = Rational{Int}[]
        if !isempty(active)
            push!(votes,average([sets[s].rare[k] for s in active]))
            isolation[k] = score(average([sets[s].isolated[k] for s in active]))
        end
        for s in ["references","profiles"]
            s != omit && haskey(sets[s].rare,k) && push!(votes,sets[s].rare[k])
        end
        length(votes) >= 2 || continue
        spread = maximum(votes)-minimum(votes)
        gap[k] = score(spread)
        rare[k] = score(average(votes))
        trust[k] = score((1-spread)*length(votes)//3)
    end
    (;rare,isolation,trust,gap)
end

function compare(base,other)
    common = sort(collect(intersect(keys(base),keys(other))))
    pairs = [(a,b) for a in common for b in common if a<b && base[a]!=base[b]]
    reversed = count(p->(base[p[1]]-base[p[2]])*(other[p[1]]-other[p[2]])<0,pairs)
    tied = count(p->other[p[1]]==other[p[2]],pairs)
    println("retained $(length(common))/$(length(base)), reversals $reversed/$(length(pairs)), new ties $tied")
end

function spearman(x,y)
    a,b = ranks(x),ranks(y)
    z = k->Float64(a[k])-0.5
    w = k->Float64(b[k])-0.5
    ks = intersect(keys(a),keys(b))
    @assert length(ks)==length(a)==length(b)
    sum(k->z(k)*w(k),ks)/sqrt(sum(k->z(k)^2,ks)*sum(k->w(k)^2,ks))
end

# Hide profile selections. Compare the same labels under all three predictors.
function profiles(train,names)
    errors = [Rational{Int}[] for i in 1:3]
    for k in names
        values = [train[s].rare[k] for s in feeds if haskey(train[s].rare,k)]
        isempty(values) && continue
        haskey(train["references"].rare,k) && haskey(train["profiles"].rare,k) || continue
        a,b = average(values),train["references"].rare[k]
        for (i,predicted) in enumerate([a,b,(a+b)/2])
            push!(errors[i],abs(predicted-train["profiles"].rare[k]))
        end
    end
    println("Held-out profiles: n=$(length(errors[1])), mean absolute errors (recordings, refs, mean) ",fmt.(average.(errors)))
end

function check()
    js = """
    import {measurements} from './palette.mjs';
    import {palette} from './styles.mjs';
    for (const name of Object.keys(palette))
      console.log([name,...(measurements[name]??Array(5).fill(null))].join('\\t'));
    """
    lines = cd(joinpath(@__DIR__,"../../../demo/sewing_patterns")) do
        readlines(`node --input-type=module -e $js`)
    end
    output = [split(line,'\t') for line in lines]
    names = first.(output)
    load(split) = Dict(s=>sample(s in feeds ? s*"-"*split : s) for s in sources)
    train,validation = load("train"),load("validation")
    @assert all(r->all(k->isempty(k) || k in names,r[2:3]),data)
    base = model(train,names)
    for (i,m) in enumerate([base.rare,base.isolation,base.trust])
        for r in output
            actual = isempty(r[i+3]) ? nothing : parse(Int,r[i+3])
            @assert get(m,r[1],nothing)==actual (i,r[1],actual,get(m,r[1],nothing))
        end
    end
    println("Verified $(length(names)) styles, $(length(base.rare)) rarity and confidence, $(length(base.isolation)) isolation")
    top(m) = first(sort(collect(keys(m)),by=k->(-m[k],k)),5)
    println("Rarest ", [(k,base.rare[k],base.trust[k]) for k in top(base.rare)])
    println("Widest gaps ", [(k,base.gap[k]) for k in top(base.gap)])
    profiles(train,names)
    print("Replace recording samples with validation: ")
    compare(base.rare,model(validation,names).rare)
    both = filter(r->!isempty(r[2]) && !isempty(r[3]),output)
    x,y = [Dict(r[1]=>parse(Float64,r[i]) for r in both) for i in 2:3]
    println("Median play rank and arrangement distance: n=$(length(both)), Spearman $(fmt(spearman(x,y)))")
    for s in feeds
        a,b = train[s],validation[s]
        pair = first(sort(collect(keys(a.weights)),by=p->(-a.weights[p],p)))
        hits = length(intersect(keys(a.pairs),keys(b.pairs)))
        println("$s: $hits/$(length(a.pairs)) pairs recur, strongest $pair, ",
                a.pairs[pair],"/",get(b.pairs,pair,0)," rows, Jaccard ",
                fmt(a.weights[pair]),"/",fmt(get(b.weights,pair,0)))
    end
    for s in [sources; "recordings"]
        print("Without $s: ")
        compare(base.rare,model(train,names,s).rare)
    end
end

check()
