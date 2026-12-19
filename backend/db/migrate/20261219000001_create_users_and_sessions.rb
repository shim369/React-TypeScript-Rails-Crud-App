class CreateUsersAndSessions < ActiveRecord::Migration[8.1]
  def change
    create_table :users do |t|
      t.string :name, null: false
      t.string :email_address, null: false
      t.string :password_digest, null: false
      t.timestamps
      t.index :email_address, unique: true
    end

    create_table :sessions do |t|
      t.references :user, null: false, foreign_key: true
      t.timestamps
    end

    # Nullable: posts written before accounts existed have no owner.
    add_reference :posts, :user, foreign_key: true
  end
end
