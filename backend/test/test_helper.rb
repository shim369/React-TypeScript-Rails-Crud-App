ENV["RAILS_ENV"] ||= "test"
require_relative "../config/environment"
require "rails/test_help"

class ActiveSupport::TestCase
  PNG = Base64.decode64("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==").freeze

  setup { Rails.cache.clear }

  PASSWORD = "correct-horse-battery"

  def create_user(name = "Alice")
    User.create!(name: name, email_address: "#{name.downcase}@example.com", password: PASSWORD)
  end

  def log_in(user)
    post session_path, params: { email_address: user.email_address, password: PASSWORD }
    assert_response :created
  end

  def upload(content, filename: "image.png", type: "image/png")
    Rack::Test::UploadedFile.new(StringIO.new(content), type, true, original_filename: filename)
  end
end
