require_relative "boot"

require "rails"
# Only the frameworks this API uses. Action Mailbox, Action Text, Action Cable
# and Action Mailer are left out so that their routes are never exposed.
require "active_model/railtie"
require "active_job/railtie"
require "active_record/railtie"
require "active_storage/engine"
require "action_controller/railtie"
require "action_view/railtie"
require "rails/test_unit/railtie"

# Require the gems listed in Gemfile, including any gems
# you've limited to :test, :development, or :production.
Bundler.require(*Rails.groups)

module Backend
  class Application < Rails::Application
    # Initialize configuration defaults for originally generated Rails version.
    config.load_defaults 8.1

    # Please, add to the `ignore` list any other `lib` subdirectories that do
    # not contain `.rb` files, or that should not be reloaded or eager loaded.
    config.autoload_lib(ignore: %w[assets tasks])

    # Only loads a smaller set of middleware suitable for API only apps.
    config.api_only = true
    config.middleware.use ActionDispatch::Cookies

    # Uploaded images are served as they are: no variants and no analysis, so
    # untrusted files never reach an image processing library.
    config.active_storage.variant_processor = :disabled
    config.active_storage.analyzers = []
    config.active_storage.previewers = []
    config.active_storage.draw_routes = false

    # Settings from the environment (see .env.example). The fallbacks are for
    # local use only: production fails on boot when a variable is missing.
    env = lambda do |name, fallback|
      Rails.env.production? ? ENV.fetch(name) : ENV.fetch(name, fallback)
    end

    # Origins that may call the API from a browser
    config.x.frontend_origins = env.call("FRONTEND_ORIGINS", "http://localhost:3000").split(",").map(&:strip)

    # Public URL of this API, used to build image URLs
    config.x.app_base_url = URI.parse(env.call("APP_BASE_URL", "http://localhost:5001"))
    routes.default_url_options = {
      protocol: config.x.app_base_url.scheme,
      host: config.x.app_base_url.host,
      port: config.x.app_base_url.port
    }
  end
end
