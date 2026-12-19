class RegistrationsController < ApplicationController
  rate_limit to: 10, within: 1.hour, only: :create, with: TOO_MANY_REQUESTS

  def create
    user = User.new(params.permit(:name, :email_address, :password))
    if user.save
      start_session_for user
      render json: { user: UserSerializer.private(user) }, status: :created
    else
      render_errors user.errors.full_messages, status: :unprocessable_content
    end
  rescue ActiveRecord::RecordNotUnique
    render_errors "Email address has already been taken", status: :unprocessable_content
  end
end
