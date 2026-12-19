# Logs users in with a row in the sessions table and a signed cookie that
# JavaScript cannot read. Deleting the row ends the session on the server.
module Authentication
  extend ActiveSupport::Concern

  included do
    include ActionController::Cookies

    before_action :verify_origin
  end

  private

  def current_session
    @current_session ||= Session.active.includes(:user).find_by(id: cookies.signed[:session_id])
  end

  def current_user = current_session&.user

  def require_login
    render_errors "Please log in to continue.", status: :unauthorized unless current_user
  end

  def start_session_for(user)
    end_session
    user.sessions.expired.delete_all
    @current_session = user.sessions.create!
    cookies.signed[:session_id] = {
      value: @current_session.id,
      expires: Session::LIFETIME,
      httponly: true,
      same_site: :lax,
      secure: Rails.env.production?
    }
  end

  def end_session
    current_session&.destroy!
    @current_session = nil
    cookies.delete(:session_id)
  end

  # Browsers send the Origin header with every write, so a page on another
  # origin cannot use the cookie (CSRF). SameSite is the first line of defense.
  def verify_origin
    return if request.get? || request.head? || request.origin.nil?
    return if Rails.configuration.x.frontend_origins.include?(request.origin)

    render_errors "Forbidden", status: :forbidden
  end
end
