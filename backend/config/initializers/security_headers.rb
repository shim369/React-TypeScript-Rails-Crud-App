# This API returns only JSON and images, so nothing it serves may run scripts,
# load other resources or be shown in a frame.
Rails.application.config.action_dispatch.default_headers = {
  "Content-Security-Policy" => "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  "Permissions-Policy" => "camera=(), geolocation=(), microphone=()",
  "Referrer-Policy" => "no-referrer",
  "X-Content-Type-Options" => "nosniff",
  "X-Frame-Options" => "DENY",
  "X-Permitted-Cross-Domain-Policies" => "none"
}
