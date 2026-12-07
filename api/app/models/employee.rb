class Employee < ApplicationRecord
  has_many :salary_records, dependent: :restrict_with_error

  validates :employee_number, :full_name, :email, :country, :department, :job_title, :hired_on, presence: true
  validates :employee_number, :email, uniqueness: { case_sensitive: false }
  validates :email, format: { with: URI::MailTo::EMAIL_REGEXP }

  scope :in_country, ->(c) { c.present? ? where(country: c) : all }
  scope :in_department, ->(d) { d.present? ? where(department: d) : all }
  scope :search, lambda { |q|
    next all if q.blank?
    term = "#{sanitize_sql_like(q.strip)}%"
    where("full_name LIKE :t OR email LIKE :t OR employee_number LIKE :t", t: term)
  }

  def current_salary(on: Date.current)
    salary_records.where("effective_on <= ?", on).order(effective_on: :desc, id: :desc).first
  end
end
