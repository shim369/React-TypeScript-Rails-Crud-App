class PostsController < ApplicationController
  rate_limit to: 300, within: 1.minute, name: "read", only: %i[index show], with: TOO_MANY_REQUESTS
  rate_limit to: 30, within: 1.minute, name: "write", only: %i[create update destroy], with: TOO_MANY_REQUESTS

  before_action :require_login, only: %i[create update destroy]
  before_action :set_post, only: %i[show update destroy]
  before_action :require_owner, only: %i[update destroy]

  def index
    render json: Post.with_attached_image.includes(:user).newest_first
  end

  def show
    render json: @post
  end

  def create
    post = current_user.posts.new(post_params)
    if post.save
      render json: post, status: :created
    else
      render_errors post.errors.full_messages, status: :unprocessable_content
    end
  end

  def update
    if @post.update(post_params)
      render json: @post
    else
      render_errors @post.errors.full_messages, status: :unprocessable_content
    end
  end

  def destroy
    @post.destroy!
    head :no_content
  end

  private

  def set_post
    @post = Post.find(params[:id])
  end

  def require_owner
    render_errors "You can only change your own posts.", status: :forbidden unless @post.user == current_user
  end

  def post_params
    params.permit(:title, :content, :image).tap do |attributes|
      # Active Storage also accepts a signed blob id as a string. Only real
      # uploads are allowed here.
      if attributes.key?(:image) && !attributes[:image].is_a?(ActionDispatch::Http::UploadedFile)
        raise ActionController::BadRequest, "image must be an uploaded file"
      end
    end
  end
end
