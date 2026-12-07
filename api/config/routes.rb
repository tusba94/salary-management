Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    resources :employees, only: %i[index show create update] do
      resources :salary_records, only: %i[index create]
    end
    get "filters", to: "filters#show"
  end
end
