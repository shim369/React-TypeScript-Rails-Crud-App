ENV["BUNDLE_GEMFILE"] ||= File.expand_path("../Gemfile", __dir__)

require "bundler/setup" # Set up gems listed in the Gemfile.
require "bootsnap/setup" # Speed up boot time by caching expensive operations.

# Load backend/.env for local development. Production reads real environment
# variables, and the dotenv gem is not installed there.
unless ENV["RAILS_ENV"] == "production"
  require "dotenv"
  Dotenv.load(File.expand_path("../.env", __dir__))
end
