# frozen_string_literal: true

require_relative "../../../usr/reports/audio_mix/reed_laws"

RSpec.describe ReedLaws do
  it "preserves arithmetic precedence, conditionals and division preconditions" do
    law = described_class.definitions("export const step=(x,y)=>x<0 ? 0 : (1-x)*y/(1+0.3*x);")
    expect(law).to include("(ite (< x 0) 0 (/ (* (- 1 x) y) (+ 1 (* 0.3 x))))")
    expect(law).to include("(and (> (+ 1 (* 0.3 x)) 0))")
  end

  it "rejects calls, non-local inputs, comments inside expressions and unsupported operators" do
    %w[sin(x) x+y x**2 x++ x/*1*/+2 x//2].each do |body|
      expect { described_class.definitions("export const law=x=>#{body};") }.to raise_error(/unsupported/)
    end
  end

  it "keeps the production expressions in the verified subset" do
    expect(described_class.definitions).not_to be_empty
  end
end
