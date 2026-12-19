require "test_helper"

class PostsControllerTest < ActionDispatch::IntegrationTest
  setup do
    @user = create_user
    @post = @user.posts.create!(title: "First", content: "Hello")
    log_in @user
  end

  test "lists posts from newest to oldest" do
    newer = @user.posts.create!(title: "Second", content: "Hi")
    get posts_path

    assert_response :success
    assert_equal [ newer.id, @post.id ], json.pluck("id")
    assert_equal({ "id" => @user.id, "name" => "Alice" }, json.first["author"])
    assert_equal %w[author content created_at id image_url title updated_at], json.first.keys.sort
  end

  test "creates a post and serves its image" do
    post posts_path, params: { title: "With image", content: "Body", image: upload(PNG) }
    assert_response :created

    get json["image_url"]
    assert_response :success
    assert_equal "image/png", response.media_type
    assert_equal PNG, response.body.b
    assert_equal "nosniff", response.headers["X-Content-Type-Options"]
  end

  test "updates the text and the image" do
    patch post_path(@post), params: { title: "Changed", image: upload(PNG) }

    assert_response :success
    assert_equal "Changed", json["title"]
    assert_not_nil json["image_url"]
  end

  test "deletes a post" do
    assert_difference("Post.count", -1) { delete post_path(@post) }
    assert_response :no_content
  end

  test "returns readable errors for blank fields" do
    post posts_path, params: { title: "", content: "" }

    assert_response :unprocessable_content
    assert_equal [ "Title can't be blank", "Content can't be blank" ], json["errors"]
  end

  test "returns 404 for an unknown post" do
    get post_path(0)

    assert_response :not_found
    assert_equal [ "Not found" ], json["errors"]
  end

  test "rejects files that only claim to be images" do
    [ "<script>alert(1)</script>", "<svg xmlns='http://www.w3.org/2000/svg'/>", "plain text" ].each do |content|
      assert_no_difference([ "Post.count", "ActiveStorage::Blob.count" ]) do
        post posts_path, params: { title: "Fake", content: "Body", image: upload(content) }
      end
      assert_response :unprocessable_content
    end
  end

  test "rejects images over the size limit" do
    post posts_path, params: { title: "Big", content: "Body", image: upload(PNG + "0" * Post::MAX_IMAGE_SIZE) }

    assert_response :unprocessable_content
    assert_equal [ "Image must be 5 MB or smaller" ], json["errors"]
  end

  test "rejects an image that is not an upload" do
    post posts_path, params: { title: "String", content: "Body", image: "signed-id" }
    assert_response :bad_request
  end

  test "limits the number of writes" do
    30.times { patch post_path(@post), params: { title: "Again" } }
    assert_response :success

    patch post_path(@post), params: { title: "Again" }
    assert_response :too_many_requests
  end

  test "shows posts to visitors but does not let them write" do
    delete session_path

    get post_path(@post)
    assert_response :success
    assert_no_difference("Post.count") do
      post posts_path, params: { title: "New", content: "Body" }
      assert_response :unauthorized
      delete post_path(@post)
      assert_response :unauthorized
    end
    patch post_path(@post), params: { title: "Changed" }
    assert_response :unauthorized
  end

  test "does not let a user change the posts of others or posts without an owner" do
    log_in create_user("Bob")
    orphan = @user.posts.create!(title: "Old", content: "From before accounts")
    orphan.update!(user: nil)

    [ @post, orphan ].each do |target|
      patch post_path(target), params: { title: "Stolen" }
      assert_response :forbidden
      delete post_path(target)
      assert_response :forbidden
      assert_not_equal "Stolen", target.reload.title
    end
  end

  test "ignores an owner sent by the client" do
    bob = create_user("Bob")
    post posts_path, params: { title: "Mine", content: "Body", user_id: bob.id }
    assert_equal @user.id, json.dig("author", "id")
  end

  test "rejects writes from other origins" do
    delete post_path(@post), headers: { "Origin" => "https://evil.example" }
    assert_response :forbidden
    assert Post.exists?(@post.id)
  end

  test "allows only the configured origins" do
    allowed = Rails.configuration.x.frontend_origins.first
    get posts_path, headers: { "Origin" => allowed }
    assert_equal allowed, response.headers["Access-Control-Allow-Origin"]

    get posts_path, headers: { "Origin" => "https://evil.example" }
    assert_nil response.headers["Access-Control-Allow-Origin"]
  end

  test "does not expose the default Active Storage routes" do
    post "/rails/active_storage/direct_uploads", params: { blob: { filename: "a" } }, as: :json
    assert_response :not_found
  end

  private

  def json = response.parsed_body
end
