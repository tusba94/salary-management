require "rails_helper"

RSpec.describe SalaryRecord do
  let(:employee) do
    Employee.create!(employee_number: "E1", full_name: "A", email: "a@acme.test", country: "India",
                     department: "Eng", job_title: "Dev", hired_on: Date.new(2020, 1, 1))
  end

  it "requires a positive integer amount and a 3-letter currency" do
    expect(described_class.new(employee:, amount_cents: 0, currency: "INR", effective_on: Date.today)).not_to be_valid
    expect(described_class.new(employee:, amount_cents: 5, currency: "inr", effective_on: Date.today)).not_to be_valid
    expect(described_class.new(employee:, amount_cents: 5, currency: "INR", effective_on: Date.today)).to be_valid
  end

  it "allows only one record per employee per effective date" do
    described_class.create!(employee:, amount_cents: 5, currency: "INR", effective_on: Date.today)
    expect(described_class.new(employee:, amount_cents: 6, currency: "INR", effective_on: Date.today)).not_to be_valid
  end
end
