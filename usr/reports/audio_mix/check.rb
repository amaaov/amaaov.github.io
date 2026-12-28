# frozen_string_literal: true

require_relative "tables"
require_relative "theorems"

abort "usage: ruby check.rb [guide.txt]" if ARGV.length > 1
data = JSON.parse(File.read(File.join(__dir__, "tables.json")))
if ARGV.first
  abort "guide and frozen tables differ" unless MixTables.extract(ARGV.first) == data
  puts "Source tables match."
end
MixTables.check(data)
MixProof.check
