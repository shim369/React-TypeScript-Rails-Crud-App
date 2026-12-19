class User < ApplicationRecord
  has_secure_password

  has_many :sessions, dependent: :delete_all
  has_many :posts, dependent: :nullify

  normalizes :name, with: ->(name) { name.strip }
  normalizes :email_address, with: ->(email) { email.strip.downcase }

  validates :name, presence: true, length: { maximum: 50 }
  validates :email_address, presence: true, uniqueness: true, length: { maximum: 254 },
    format: { with: URI::MailTo::EMAIL_REGEXP, allow_blank: true }
  validates :password, length: { minimum: 12 }, allow_blank: true
end
