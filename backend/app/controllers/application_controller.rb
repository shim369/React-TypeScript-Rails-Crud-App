class ApplicationController < ActionController::API
  rescue_from ActiveRecord::RecordNotFound do
    render_errors "Not found", status: :not_found
  end

  rescue_from ActionController::BadRequest do
    render_errors "Bad request", status: :bad_request
  end

  private

  def render_errors(*messages, status:)
    render json: { errors: messages.flatten }, status: status
  end
end
