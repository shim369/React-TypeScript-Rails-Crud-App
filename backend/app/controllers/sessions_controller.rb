class SessionsController < ApplicationController
  rate_limit to: 10, within: 3.minutes, only: :create, with: TOO_MANY_REQUESTS

  # Responds with { user: null } when nobody is logged in.
  def show
    response.headers["Cache-Control"] = "no-store"
    render json: { user: current_user&.then { UserSerializer.private(it) } }
  end

  def create
    user = User.authenticate_by(email_address: params[:email_address].to_s, password: params[:password].to_s)
    return render_errors("The email address or password is wrong.", status: :unauthorized) unless user

    start_session_for user
    render json: { user: UserSerializer.private(user) }, status: :created
  end

  def destroy
    end_session
    head :no_content
  end
end
