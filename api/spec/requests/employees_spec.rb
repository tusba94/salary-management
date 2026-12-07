require "rails_helper"

RSpec.describe "Employees API", type: :request do
  def make(n, **o)
    Employee.create!({ employee_number: "E#{n}", full_name: "Person #{n}", email: "p#{n}@acme.test",
                       country: "India", department: "Eng", job_title: "Dev", hired_on: Date.new(2020, 1, 1) }.merge(o))
  end

  it "paginates, filters and searches" do
    make(1); make(2, country: "USA"); make(3, department: "Sales", full_name: "Zed")
    get "/api/employees", params: { country: "India", per_page: 1, page: 2 }
    body = response.parsed_body
    expect(body["meta"]).to include("total" => 2, "total_pages" => 2, "page" => 2)
    get "/api/employees", params: { q: "Zed" }
    expect(response.parsed_body["data"].map { |e| e["employee_number"] }).to eq(["E3"])
  end

  it "includes the current salary in the list" do
    e = make(1)
    e.salary_records.create!(amount_cents: 5_000_00, currency: "INR", effective_on: Date.new(2021, 1, 1))
    e.salary_records.create!(amount_cents: 6_000_00, currency: "INR", effective_on: Date.new(2022, 1, 1))
    get "/api/employees"
    expect(response.parsed_body["data"].first["salary"]).to include("amount_cents" => 6_000_00)
  end

  it "creates and updates, returning validation errors" do
    post "/api/employees", params: { employee: { full_name: "X" } }
    expect(response).to have_http_status(:unprocessable_content)
    post "/api/employees", params: { employee: { employee_number: "E9", full_name: "X", email: "x@acme.test",
                                                 country: "UK", department: "Eng", job_title: "Dev", hired_on: "2024-01-01" } }
    expect(response).to have_http_status(:created)
    id = response.parsed_body.dig("data", "id")
    patch "/api/employees/#{id}", params: { employee: { job_title: "Lead" } }
    expect(response.parsed_body.dig("data", "job_title")).to eq("Lead")
  end

  it "keeps salary history, newest first" do
    e = make(1)
    post "/api/employees/#{e.id}/salary_records", params: { salary_record: { amount_cents: 100, currency: "GBP", effective_on: "2023-01-01" } }
    post "/api/employees/#{e.id}/salary_records", params: { salary_record: { amount_cents: 200, currency: "GBP", effective_on: "2024-01-01" } }
    get "/api/employees/#{e.id}/salary_records"
    expect(response.parsed_body["data"].map { |r| r["amount_cents"] }).to eq([200, 100])
    post "/api/employees/#{e.id}/salary_records", params: { salary_record: { amount_cents: 0, currency: "GBP", effective_on: "2025-01-01" } }
    expect(response).to have_http_status(:unprocessable_content)
  end
end
