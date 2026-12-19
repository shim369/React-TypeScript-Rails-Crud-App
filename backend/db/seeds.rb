# Sample posts for local development. Safe to run more than once.
# Load them with: bin/rails db:seed
return unless Rails.env.development?

[
  [ "2024-05-11", "Getting started with Rails API mode", "Generate a lean Rails app with --api, add a Post model and expose JSON endpoints.", "rails.png" ],
  [ "2024-05-12", "Calling the API from React", "Fetch posts with axios in useEffect, type them with TypeScript and render a card grid.", nil ],
  [ "2024-05-13", "Configuring CORS", "Allow the React dev server to talk to Rails on port 5001 with rack-cors.", nil ],
  [ "2024-05-14", "Uploading images with Active Storage", "Send multipart FormData from React and attach the file to a post on the Rails side.", "storage.png" ],
  [ "2024-05-15", "Typing posts with TypeScript", "Share a Post interface across list, detail, create and edit pages.", "ts.png" ],
  [ "2024-05-16", "Running the backend in Docker", "Use the generated Dockerfile to boot Puma with SQLite.", "docker.png" ]
].each do |date, title, content, image|
  Post.find_or_create_by!(title: title) do |post|
    post.content = content
    post.created_at = date
    post.image.attach(io: File.open(Rails.root.join("db/seeds", image)), filename: image) if image
  end
end
