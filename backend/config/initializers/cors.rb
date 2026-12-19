# Be sure to restart your server when you modify this file.

# Lets the React frontend (FRONTEND_ORIGINS in .env) call the API.
# Read more: https://github.com/cyu/rack-cors
Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allow do
    origins(*Rails.configuration.x.frontend_origins)
    %w[/api/posts* /api/session /api/registration].each do |path|
      resource path,
        headers: %w[Accept Content-Type],
        methods: %i[get post put patch delete options head],
        credentials: true # the session cookie
    end
  end
end
