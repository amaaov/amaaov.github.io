using Test
include("phase_report.jl")

@testset "Only the ball fixes the split" begin
    p = [i^2 + k*i + k for k in 1:3, i in 1:5]
    for stride in (1, 2)
        @test acceleration(p,stride) == fill(2.0,3)
        @test acceleration(reverse(p,dims=2),stride) == acceleration(p,stride)
    end
    @test cut([2.,-3.,-4.,3.]) == -0.5
    @test cut([0.,0.,1.,1.,1.]) == 0.5
    @test_throws ArgumentError cut(ones(4))
    vals = [-4.,-3.,-2.,1.,1.,2.,9.]
    candidates = [(a+b)/2 for (a,b) in zip(vals, vals[2:end]) if a!=b]
    cost(x) = sum(sum(abs2, a .- mean(a)) for a in (vals[vals .<= x], vals[vals .> x]))
    @test cost(cut(vals)) ≈ minimum(cost, candidates)
end

@testset "Runs respect gaps, clips and labels" begin
    rows = [(clip=1,b=1,t=5),(clip=1,b=2,t=5),(clip=1,b=1,t=6),
            (clip=1,b=1,t=8),(clip=2,b=1,t=9)]
    @test runs(rows, [false,true,false,false,false]) == [(false,2),(true,1),(false,1),(false,1)]
end

@testset "Independent hand channel" begin
    p = zeros(3,5,5)
    p[1,1,:] = 1:5
    p[1,4,:] = (1:5) .+ 0.125
    p[1,5,:] .= 2.5
    @test handcheck(p,1,3) == (0.125,0.0)
    @test handcheck(reverse(p,dims=3),1,3) == (0.125,0.0)
end

@testset "Smooth transition uses the same inputs" begin
    row = (; track=ones(3,5), x=(; square=[0.0]))
    @test phase_input(row,1.0,:smooth,1.0,false)[2] == 0.5
    @test phase_input(row,0.5,:smooth,1.0,false)[2] ≈ 1/(1+exp(5))
    @test phase_input(row,1.5,:smooth,1.0,false)[2] ≈ 1/(1+exp(-5))
end
