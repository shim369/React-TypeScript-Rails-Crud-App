class Post < ApplicationRecord
  IMAGE_TYPES = %w[image/png image/jpeg image/webp image/gif].freeze
  MAX_IMAGE_SIZE = 5.megabytes

  # Posts written before accounts existed have no owner, and nobody can edit them.
  belongs_to :user, optional: true
  has_one_attached :image

  validates :user, presence: true, on: :create

  validates :title, presence: true, length: { maximum: 255 }
  validates :content, presence: true, length: { maximum: 10_000 }
  validate :image_must_be_safe

  scope :newest_first, -> { order(created_at: :desc, id: :desc) }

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
