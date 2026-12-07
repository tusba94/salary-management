module Api
  class SalaryRecordsController < ApplicationController
    def index
      employee = Employee.find(params[:employee_id])
      records = employee.salary_records.order(effective_on: :desc, id: :desc)
      render json: { data: records.as_json(only: %i[id amount_cents currency effective_on]) }
    end

    def create
      employee = Employee.find(params[:employee_id])
      record = employee.salary_records.new(params.require(:salary_record).permit(:amount_cents, :currency, :effective_on))
      if record.save
        render json: { data: record.as_json(only: %i[id amount_cents currency effective_on]) }, status: :created
      else
        render json: { errors: record.errors.full_messages }, status: :unprocessable_content
      end
    end
  end
end
