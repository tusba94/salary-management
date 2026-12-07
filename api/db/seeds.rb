# Seeds 10,000 employees with 1-4 salary history records each. Deterministic (fixed seed),
# bulk-inserted in batches so it runs in a few seconds.
require "faker"
Faker::Config.random = Random.new(42)
rng = Random.new(42)

COUNTRIES = {
  "India" => ["INR", 1_800_000], "United States" => ["USD", 95_000], "United Kingdom" => ["GBP", 62_000],
  "Germany" => ["EUR", 68_000], "Canada" => ["CAD", 85_000], "Australia" => ["AUD", 90_000],
  "Singapore" => ["SGD", 88_000], "Brazil" => ["BRL", 180_000]
}.freeze
DEPARTMENTS = %w[Engineering Sales Marketing Finance HR Operations Support Legal Product Design].freeze
TITLES = { "Junior" => 0.6, "Mid" => 1.0, "Senior" => 1.4, "Lead" => 1.8, "Manager" => 2.2 }.freeze
COUNT = ENV.fetch("SEED_COUNT", 10_000).to_i

SalaryRecord.delete_all
Employee.delete_all
now = Time.current
countries = COUNTRIES.keys

COUNT.times.each_slice(1000) do |batch|
  rows = batch.map do |i|
    first = Faker::Name.first_name
    last = Faker::Name.last_name
    level = TITLES.keys[rng.rand(TITLES.size)]
    dept = DEPARTMENTS[rng.rand(DEPARTMENTS.size)]
    { employee_number: format("EMP%05d", i + 1), full_name: "#{first} #{last}",
      email: "#{first}.#{last}.#{i + 1}@acme.example".downcase, country: countries[rng.rand(countries.size)],
      department: dept, job_title: "#{level} #{dept == 'Engineering' ? 'Engineer' : "#{dept} Specialist"}",
      hired_on: Date.new(2015, 1, 1) + rng.rand(0..3_500), active: rng.rand < 0.97,
      created_at: now, updated_at: now }
  end
  Employee.insert_all!(rows)
end

ids = Employee.order(:id).pluck(:id, :country, :job_title, :hired_on)
ids.each_slice(1000) do |slice|
  records = slice.flat_map do |id, country, title, hired_on|
    currency, base = COUNTRIES.fetch(country)
    mult = TITLES.fetch(title.split.first)
    steps = rng.rand(1..4)
    amount = (base * mult * (0.85 + rng.rand * 0.3)).round
    steps.times.map do |s|
      amount = (amount * (1 + rng.rand * 0.08)).round if s.positive?
      { employee_id: id, amount_cents: amount * 100, currency: currency,
        effective_on: [hired_on + s * 365, Date.current].min, created_at: now, updated_at: now }
    end
  end
  SalaryRecord.insert_all!(records)
end
puts "Seeded #{Employee.count} employees, #{SalaryRecord.count} salary records"
