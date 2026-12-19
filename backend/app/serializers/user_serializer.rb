# The email address is only ever sent to its owner.
module UserSerializer
  def self.public(user) = { id: user.id, name: user.name }

  def self.private(user) = public(user).merge(email_address: user.email_address)
end
