class Post < ApplicationRecord
  IMAGE_TYPES = %w[image/png image/jpeg image/webp image/gif].freeze
  MAX_IMAGE_SIZE = 5.megabytes
  PER_PAGE = 9
  MAX_SUGGESTIONS = 8
  MAX_QUERY_LENGTH = 100

  # Posts written before accounts existed have no owner, and nobody can edit them.
  belongs_to :user, optional: true
  has_one_attached :image

  validates :user, presence: true, on: :create

  validates :title, presence: true, length: { maximum: 255 }
  validates :content, presence: true, length: { maximum: 10_000 }
  validate :image_must_be_safe

  scope :newest_first, -> { order(created_at: :desc, id: :desc) }

  class << self
    # Posts that contain every word of the query in the title or the content
    def search(query)
      words_in(query).reduce(all) do |posts, word|
        posts.where(contains(:title, word).or(contains(:content, word)))
      end
    end

    # Posts for the predictive search, best matches first: titles that
    # start with the query, then titles with a word that starts with it
    def suggest(query)
      words = words_in(query)
      return none if words.empty?

      phrase = sanitize_sql_like(words.join(" "))
      title = arel_table[:title]
      rank = Arel::Nodes::Case.new
        .when(title.matches("#{phrase}%", "\\"), 0)
        .when(title.matches("% #{phrase}%", "\\"), 1)
        .else(2)
      words.reduce(all) { |posts, word| posts.where(contains(:title, word)) }
        .order(rank).newest_first.limit(MAX_SUGGESTIONS)
    end

    private

    # Full-width spaces separate words too.
    def words_in(query) = query.to_s.first(MAX_QUERY_LENGTH).delete("\0").split(/[[:space:]]+/).reject(&:empty?)

    # LIKE with the wildcards in the word escaped
    def contains(column, word) = arel_table[column].matches("%#{sanitize_sql_like(word)}%", "\\")
  end

  def author = user && UserSerializer.public(user)

  def image_url
    return unless image.attached?

    Rails.application.routes.url_helpers.image_url(signed_id: image.blob.signed_id, filename: image.filename.to_s)
  end

  # The fields the API exposes
  def serializable_hash(_options = nil)
    super(only: %i[id title content created_at updated_at], methods: %i[author image_url])
  end

  private

  def image_must_be_safe
    change = attachment_changes["image"]
    return unless change.is_a?(ActiveStorage::Attached::Changes::CreateOne)

    errors.add(:image, "must be 5 MB or smaller") if change.blob.byte_size > MAX_IMAGE_SIZE
    errors.add(:image, "must be a PNG, JPEG, WebP or GIF file") unless IMAGE_TYPES.include?(detected_type(change.attachable))
  end

  # Reads the type from the first bytes of the file. The file name and the
  # Content-Type header are sent by the client, so they are not trusted.
  def detected_type(attachable)
    io = attachable.is_a?(Hash) ? attachable.fetch(:io) : attachable.tempfile
    io.rewind
    Marcel::MimeType.for(io)
  ensure
    io&.rewind
  end
end
