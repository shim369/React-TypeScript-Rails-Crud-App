require "test_helper"

class AccountsTest < ActionDispatch::IntegrationTest
  test "signs up, stays logged in and logs out" do
    post registration_path, params: { name: " Alice ", email_address: " Alice@Example.com ", password: PASSWORD }
    assert_response :created
    assert_match(/httponly/i, response.headers["Set-Cookie"])
    assert_match(/samesite=lax/i, response.headers["Set-Cookie"])

    get session_path
    assert_equal({ "id" => User.last.id, "name" => "Alice", "email_address" => "alice@example.com" }, json["user"])

    assert_difference("Session.count", -1) { delete session_path }
    get session_path
    assert_nil json["user"]
  end

  test "rejects a short password, a bad address and an address in use" do
    create_user
    post registration_path, params: { name: "Bob", email_address: "nope", password: "short" }
    assert_response :unprocessable_content
    assert_equal [ "Email address is invalid", "Password is too short (minimum is 12 characters)" ], json["errors"].sort

    post registration_path, params: { name: "Bob", email_address: "ALICE@example.com", password: PASSWORD }
    assert_equal [ "Email address has already been taken" ], json["errors"]
  end

  test "gives the same answer for a wrong password and an unknown address" do
    user = create_user
    answers = [ user.email_address, "nobody@example.com" ].map do |email|
      post session_path, params: { email_address: email, password: "wrong-password" }
      assert_response :unauthorized
      response.body
    end
    assert_equal 1, answers.uniq.size
  end

  test "a copied cookie stops working after logout and after 30 days" do
    user = create_user
    log_in user
    cookie = cookies[:session_id]
    delete session_path
    cookies[:session_id] = cookie
    get session_path
    assert_nil json["user"]

    log_in user
    travel Session::LIFETIME + 1.minute
    get session_path
    assert_nil json["user"]
  end

  test "rejects a forged cookie" do
    create_user.sessions.create!
    cookies[:session_id] = Session.last.id.to_s
    get session_path
    assert_nil json["user"]
  end

  test "limits login attempts" do
    10.times { post session_path, params: { email_address: "a@example.com", password: "x" } }
    assert_response :unauthorized
    post session_path, params: { email_address: "a@example.com", password: "x" }
    assert_response :too_many_requests
  end

  private

  def json = response.parsed_body
end
