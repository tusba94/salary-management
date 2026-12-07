class SalaryRecord < ApplicationRecord
  belongs_to :employee

  validates :amount_cents, numericality: { only_integer: true, greater_than: 0 }
  validates :currency, format: { with: /\A[A-Z]{3}\z/ }
  validates :effective_on, presence: true
  validates :effective_on, uniqueness: { scope: :employee_id }
end
