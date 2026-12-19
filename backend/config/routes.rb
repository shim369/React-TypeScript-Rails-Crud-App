Rails.application.routes.draw do
  # Health check for load balancers and uptime monitors
  get "up" => "rails/health#show", as: :rails_health_check

  scope :api do
    resource :registration, only: :create
    resource :session, only: %i[show create destroy]
    resources :posts, only: %i[index create show update destroy] do
      get :suggestions, on: :collection
    end

    # The only Active Storage endpoint. The default routes are turned off in
    # config/application.rb because they include anonymous direct uploads.
    get "images/:signed_id/*filename" => "active_storage/blobs/proxy#show", as: :image, format: false
  end
end
