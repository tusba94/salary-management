class CreateEmployees < ActiveRecord::Migration[8.1]
  def change
    create_table :employees do |t|
      t.string :employee_number, null: false
      t.string :full_name, null: false
      t.string :email, null: false
      t.string :country, null: false
      t.string :department, null: false
      t.string :job_title, null: false
      t.date :hired_on, null: false
      t.boolean :active, null: false, default: true

      t.timestamps
    end
    add_index :employees, :employee_number, unique: true
    add_index :employees, :email, unique: true
    add_index :employees, :full_name
    add_index :employees, [:country, :department]
    add_index :employees, [:country, :job_title]
  end
end
