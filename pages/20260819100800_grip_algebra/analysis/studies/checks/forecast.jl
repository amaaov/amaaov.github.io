using LinearAlgebra, Statistics

function extrapolate(p, ahead)
    step = (p[:,5] - p[:,1]) / 4
    accel = (p[:,5] - 2p[:,3] + p[:,1]) / 4
    linear = ahead * step
    linear, linear + ahead * (ahead + 4) / 2 * accel
end

function features(history, ball)
    pos = history[:,:,5]
    track = history[:,ball,:]
    delta = diff(track, dims=2)
    offsets = [pos[:,h] - pos[:,ball] for h in 4:5]
    distance, side = findmin(norm.(offsets))
    hand = history[:,side + 3,:]
    change = (hand[:,5] - hand[:,1]) - (track[:,5] - track[:,1])
    other = sort([minimum(norm(pos[:,h] - pos[:,b]) for h in 4:5)
                  for b in 1:3 if b != ball])
    # Use the same velocity interaction for binary and continuous cues.
    motion = [1; track[:,5] - track[:,1]; change]
    (; ball=[track[:,5]; vec(delta)], hand=[offsets[side]; change],
       distance, other, motion)
end

gate(x, r) = (x.distance < r, min(x.distance, first(x.other)) >= r)

function examples(clip, ahead)
    result = NamedTuple[]
    for t in 5:size(clip,3)-ahead, ball in 1:3
        history = @view clip[:,:,t-4:t]
        input = features(history, ball)
        target = clip[:,ball,t+ahead] - clip[:,ball,t]
        linear, quadratic = extrapolate(history[:,ball,:], ahead)
        push!(result, (; input, target, linear, quadratic))
    end
    result
end

function predict(x, y, test, penalty)
    center = mean(x, dims=1)
    scale = std(x, dims=1, corrected=false)
    scale[scale .< 1e-12] .= 1
    z = (x .- center) ./ scale
    base = mean(y, dims=1)
    weights = (z'z + size(x,1)*penalty*I) \ (z' * (y .- base))
    ((test .- center) ./ scale) * weights .+ base
end

function splitrows(lengths, group)
    train = findall(n -> n <= 140 && n != group, lengths)
    train, findall(==(group), lengths)
end
