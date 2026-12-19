ENV["RAILS_ENV"] ||= "test"
require_relative "../config/environment"
require "rails/test_help"

class ActiveSupport::TestCase
  PNG = Base64.decode64("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==").freeze

  setup { Rails.cache.clear }

  def upload(content, filename: "image.png", type: "image/png")
    Rack::Test::UploadedFile.new(StringIO.new(content), type, true, original_filename: filename)
  end
end
