class CreateSalaryRecords < ActiveRecord::Migration[8.1]
  def change
    create_table :salary_records do |t|
      t.references :employee, null: false, foreign_key: true
      t.integer :amount_cents, null: false # minor units (no floats for money)
      t.string :currency, null: false, limit: 3
      t.date :effective_on, null: false

      t.timestamps
    end
    add_index :salary_records, [:employee_id, :effective_on]
  end
end
