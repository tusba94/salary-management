require "rails_helper"

RSpec.describe Employee do
  def build_employee(**attrs)
    described_class.new({ employee_number: "E1", full_name: "Asha Rao", email: "asha@acme.test",
                          country: "India", department: "Engineering", job_title: "Engineer",
                          hired_on: Date.new(2020, 1, 1) }.merge(attrs))
  end

  it "is valid with required attributes" do
    expect(build_employee).to be_valid
  end

  it "rejects duplicate emails case-insensitively" do
    build_employee.save!
    dup = build_employee(employee_number: "E2", email: "ASHA@acme.test")
    expect(dup).not_to be_valid
  end

  describe ".search" do
    before do
      build_employee.save!
      build_employee(employee_number: "E2", full_name: "Bob Lee", email: "bob@acme.test").save!
    end

    it "matches by name, email or employee number prefix" do
      expect(described_class.search("asha").pluck(:employee_number)).to eq(["E1"])
      expect(described_class.search("bob@").pluck(:employee_number)).to eq(["E2"])
      expect(described_class.search("E2").pluck(:full_name)).to eq(["Bob Lee"])
    end

    it "returns everything for a blank query" do
      expect(described_class.search("").count).to eq(2)
    end
  end

  describe "#current_salary" do
    it "returns the latest record effective on or before the date" do
      e = build_employee.tap(&:save!)
      e.salary_records.create!(amount_cents: 100_00, currency: "INR", effective_on: Date.new(2021, 1, 1))
      newer = e.salary_records.create!(amount_cents: 120_00, currency: "INR", effective_on: Date.new(2022, 1, 1))
      e.salary_records.create!(amount_cents: 999_00, currency: "INR", effective_on: Date.new(2030, 1, 1))
      expect(e.current_salary(on: Date.new(2023, 1, 1))).to eq(newer)
    end
  end
end
