module Api
  class EmployeesController < ApplicationController
    MAX_PER_PAGE = 100

    def index
      scope = Employee.search(params[:q]).in_country(params[:country]).in_department(params[:department])
      scope = scope.where(job_title: params[:job_title]) if params[:job_title].present?
      per = params.fetch(:per_page, 25).to_i.clamp(1, MAX_PER_PAGE)
      page = [params.fetch(:page, 1).to_i, 1].max
      total = scope.count
      records = scope.order(:full_name, :id).limit(per).offset((page - 1) * per).to_a
      salaries = current_salaries(records)
      render json: { data: records.map { |e| serialize(e, salaries[e.id]) },
                     meta: { page:, per_page: per, total:, total_pages: (total / per.to_f).ceil } }
    end

    def show
      e = Employee.find(params[:id])
      render json: { data: serialize(e, e.current_salary) }
    end

    def create
      e = Employee.new(employee_params)
      if e.save
        render json: { data: serialize(e, nil) }, status: :created
      else
        render json: { errors: e.errors.full_messages }, status: :unprocessable_content
      end
    end

    def update
      e = Employee.find(params[:id])
      if e.update(employee_params)
        render json: { data: serialize(e, e.current_salary) }
      else
        render json: { errors: e.errors.full_messages }, status: :unprocessable_content
      end
    end

    private

    def employee_params
      params.require(:employee).permit(:employee_number, :full_name, :email, :country, :department,
                                       :job_title, :hired_on, :active)
    end

    # One query for the page instead of N+1.
    def current_salaries(employees)
      ids = employees.map(&:id)
      today = Date.current
      SalaryRecord.where(employee_id: ids).where("effective_on <= ?", today)
                  .order(:employee_id, effective_on: :desc, id: :desc)
                  .each_with_object({}) { |r, h| h[r.employee_id] ||= r }
    end

    def serialize(e, salary)
      e.slice(:id, :employee_number, :full_name, :email, :country, :department, :job_title, :hired_on, :active)
       .merge(salary: salary && { amount_cents: salary.amount_cents, currency: salary.currency,
                                   effective_on: salary.effective_on })
    end
  end
end
