using Test
include("forecast_direction.jl")

@testset "Past only and geometry" begin
    clip = zeros(3, 5, 15)
    for t in 1:15
        clip[:,1,t] = [t^2, 2t, -t]
        clip[:,4,t] = clip[:,1,t] .+ [0.125, 0, 0]
        clip[:,5,t] = clip[:,1,t] .+ [1, 0, 0]
    end
    history = clip[:,:,1:5]
    @test extrapolate(history[:,1,:], 5) == ([30,10,-5], [75,10,-5])
    x = features(history, 1)
    @test x.distance == 0.125
    @test x == features(history[:,[1,3,2,5,4],:], 1)
    @test !gate(x, 0.125)[1]
    @test gate(x, 0.14)[1]
    @test !gate(x, 0.14)[2]
    @test gate(x, 0.11)[2]
    @test length(examples(clip, 5)) == 18
    firstcase = first(examples(clip, 5))
    @test firstcase.target == [75,10,-5]
    clip[:,:,6:end] .= 1000
    @test firstcase.input == first(examples(clip, 5)).input
    @test firstcase.target != first(examples(clip, 5)).target
end

@testset "Fit on training examples only" begin
    # One feature changes, one is constant. Population variance of the first is 1.
    x = [0.0 5; 2 5]
    y = [0.0 1; 2 1]
    @test predict(x, y, [3.0 10], 1.0) ≈ [2.0 1]
    @test predict(x, y, [3.0 10; 900 42], 1.0)[1,:] ≈ [2.0,1]
    lengths = [30,30,50,140,141,200]
    @test splitrows(lengths, 30) == ([3,4], [1,2])
    @test splitrows(lengths, 141) == ([1,2,3,4], [5])
end

@testset "Purge the full training window" begin
    clips = [(n=12, shapes=collect(1:12)), (n=10, shapes=[1; 14:22])]
    mask = blocked(clips, 5, 10)
    @test mask == [trues(3); falses(6); trues(3)]
    clips[1].shapes[10] = 22
    @test all(blocked(clips, 5, 10))
end

@testset "Never bridge a collapsed frame" begin
    raw = ones(3,5,21)
    raw[:,:,11] .= 0
    clip = (; points=raw, n=21)
    @test intact([clip],5) == [trues(3); falses(30); trues(3)]
    raw[3,5,11] = 0.1
    @test all(intact([clip],5))
end

@testset "Check the regression by augmented least squares" begin
    x = reshape(sin.(1:120), 20, 6)
    y = reshape(cos.(1:60), 20, 3)
    z = (x .- mean(x,dims=1)) ./ std(x,dims=1,corrected=false)
    system = [ones(20) z; zeros(6) sqrt(20e-4)*I(6)]
    fit = system \ [y; zeros(6,3)]
    @test predict(x,y,x[1:4,:],1e-4) ≈ [ones(4) z[1:4,:]] * fit
end

@testset "The same centres in either direction" begin
    raw = ones(3,5,85)
    raw[:,:,42] .= 0
    @test centres((points=raw,n=85),20) == [21,63,64,65]
    x = expanded(design(features(raw[:,:,1:5], 1)))
    @test length(x.square) == 135
    @test x.full[end-119:end] == x.square[end-119:end]
end
