# frozen_string_literal: true

require "ripper"

# Only the shared arithmetic subset of JS and Ruby. No calls, property access,
# implicit casts or evaluation. Interpret decimal literals as exact reals.
module ReedLaws
  module_function

  SOURCE = File.expand_path("../../../demo/sewing_patterns/reed-laws.mjs", __dir__)
  LINE = /\Aexport const (\w+)=(?:\(([a-z](?:,[a-z])*)\)|([a-z]))=>([a-z0-9.()+*\/< >?:-]+);\z/

  def definitions(source = File.read(SOURCE))
    source.lines.map do |line|
      next if line.start_with?("//")
      name, args, single, rhs = line.chomp.match(LINE)&.captures
      raise "unsupported law" if !name || rhs.match?(%r{//|/\*|\*/|\+\+|--})
      vars = (args || single).split(",")
      parameters = vars.map { |var| "(#{var} Real)" }.join(" ")
      divisors = []
      body = expression(Ripper.sexp(rhs), vars, divisors)
      defined = divisors.empty? ? "true" : "(and #{divisors.join(' ')})"
      "(define-fun #{name} (#{parameters}) Real #{body})\n" \
        "(define-fun #{name}Defined (#{parameters}) Bool #{defined})\n"
    end.join
  end

  def expression(node, vars, divisors)
    visit = ->(child) { expression(child, vars, divisors) }
    case node
    in [:program | :paren, [term]] then visit.call(term)
    in [:vcall, [:@ident, var, _]] if vars.include?(var) then var
    in [:@int | :@float, literal, _] if literal.match?(/\A(?:0|[1-9]\d*)(?:\.\d+)?\z/) then literal
    in [:binary, left, op, right] if %i[+ - * / < >].include?(op)
      a = visit.call(left)
      b = visit.call(right)
      divisors << "(> #{b} 0)" if op == :/
      "(#{op} #{a} #{b})"
    in [:ifop, test, yes, no]
      "(ite #{visit.call(test)} #{visit.call(yes)} #{visit.call(no)})"
    else raise "unsupported arithmetic"
    end
  end
end
