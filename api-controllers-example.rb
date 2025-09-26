# Exemplos de Controllers Rails API

# app/controllers/api/v1/base_controller.rb
module Api
  module V1
    class BaseController < ActionController::API
      before_action :authenticate_user!

      private

      def authenticate_user!
        header = request.headers['Authorization']
        header = header.split(' ').last if header

        begin
          decoded = JWT.decode(header, jwt_secret, true, algorithm: 'HS256')
          @current_user = User.find(decoded[0]['user_id'])
        rescue JWT::DecodeError => e
          render json: { errors: ['Token inválido'] }, status: :unauthorized
        rescue ActiveRecord::RecordNotFound => e
          render json: { errors: ['Usuário não encontrado'] }, status: :unauthorized
        end
      end

      def current_user
        @current_user
      end

      def jwt_secret
        Rails.application.credentials.secret_key_base
      end
    end
  end
end

# app/controllers/api/v1/auth_controller.rb
module Api
  module V1
    class AuthController < ActionController::API
      def register
        user = User.new(user_params)

        if user.save
          token = encode_token(user_id: user.id)
          render json: {
            user: UserSerializer.new(user).serializable_hash,
            token: token
          }, status: :created
        else
          render json: { errors: user.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def login
        user = User.find_by(email: params[:email])

        if user&.authenticate(params[:password])
          token = encode_token(user_id: user.id)
          render json: {
            user: UserSerializer.new(user).serializable_hash,
            token: token
          }, status: :ok
        else
          render json: { errors: ['Email ou senha inválidos'] }, status: :unauthorized
        end
      end

      def refresh
        # Implementar refresh token se necessário
      end

      private

      def user_params
        params.permit(:email, :password, :password_confirmation, :name)
      end

      def encode_token(payload)
        JWT.encode(payload, Rails.application.credentials.secret_key_base)
      end
    end
  end
end

# app/controllers/api/v1/transactions_controller.rb
module Api
  module V1
    class TransactionsController < Api::V1::BaseController
      before_action :set_transaction, only: [:show, :update, :destroy]

      def index
        transactions = current_user.transactions
                                  .includes(:category)
                                  .order(date: :desc)
                                  .page(params[:page])

        render json: TransactionSerializer.new(
          transactions,
          include: [:category]
        ).serializable_hash
      end

      def show
        render json: TransactionSerializer.new(
          @transaction,
          include: [:category]
        ).serializable_hash
      end

      def create
        transaction = current_user.transactions.build(transaction_params)

        if transaction.save
          render json: TransactionSerializer.new(transaction).serializable_hash,
                 status: :created
        else
          render json: { errors: transaction.errors.full_messages },
                 status: :unprocessable_entity
        end
      end

      def update
        if @transaction.update(transaction_params)
          render json: TransactionSerializer.new(@transaction).serializable_hash
        else
          render json: { errors: @transaction.errors.full_messages },
                 status: :unprocessable_entity
        end
      end

      def destroy
        @transaction.destroy
        head :no_content
      end

      def tithes
        tithes = current_user.transactions
                            .tithes_and_offerings
                            .includes(:category)
                            .order(date: :desc)

        analytics = {
          total_month: Transaction.total_tithes_for_period(
            current_user,
            Date.current.beginning_of_month,
            Date.current.end_of_month
          ),
          percentage: Transaction.tithe_percentage_for_period(
            current_user,
            Date.current.beginning_of_month,
            Date.current.end_of_month
          ),
          suggested: Transaction.calculate_suggested_tithe(
            current_user.transactions.income.by_month(Date.current).sum(:amount)
          )
        }

        render json: {
          tithes: TransactionSerializer.new(tithes).serializable_hash,
          analytics: analytics
        }
      end

      private

      def set_transaction
        @transaction = current_user.transactions.find(params[:id])
      end

      def transaction_params
        params.permit(
          :title, :amount, :date, :transaction_type,
          :category_id, :is_tithe, :tithe_percentage,
          :church_name, :offering_type, :notes
        )
      end
    end
  end
end

# app/controllers/api/v1/dashboard_controller.rb
module Api
  module V1
    class DashboardController < Api::V1::BaseController
      def index
        dashboard_data = {
          balance: calculate_balance,
          monthly_income: monthly_income,
          monthly_tithes: monthly_tithes,
          tithe_percentage: tithe_percentage,
          daily_verse: daily_verse,
          recent_transactions: recent_transactions,
          reminders: spiritual_reminders,
          goals: financial_goals,
          christian_expenses: christian_expenses
        }

        render json: dashboard_data
      end

      def monthly_report
        advisor = ChristianFinancialAdvisor.new(current_user)
        report = advisor.generate_monthly_report

        render json: report
      end

      private

      def calculate_balance
        current_user.transactions.sum(
          "CASE WHEN transaction_type = 0 THEN amount ELSE -amount END"
        )
      end

      def monthly_income
        current_user.transactions
                    .income
                    .by_month(Date.current)
                    .sum(:amount)
      end

      def monthly_tithes
        Transaction.total_tithes_for_period(
          current_user,
          Date.current.beginning_of_month,
          Date.current.end_of_month
        )
      end

      def tithe_percentage
        Transaction.tithe_percentage_for_period(
          current_user,
          Date.current.beginning_of_month,
          Date.current.end_of_month
        )
      end

      def daily_verse
        verse = BiblicalReference.daily_verse
        return nil unless verse

        {
          reference: verse.verse_reference,
          text: verse.verse_text,
          topic: verse.topic
        }
      end

      def recent_transactions
        transactions = current_user.transactions
                                  .includes(:category)
                                  .order(date: :desc)
                                  .limit(5)

        TransactionSerializer.new(transactions).serializable_hash[:data]
      end

      def spiritual_reminders
        reminders = []

        if tithe_percentage < 10
          reminders << {
            type: 'tithe',
            message: "Seu dízimo está em #{tithe_percentage.round(2)}%",
            priority: 'high'
          }
        end

        if calculate_balance < 0
          reminders << {
            type: 'balance',
            message: 'Saldo negativo - busque sabedoria',
            priority: 'high'
          }
        end

        reminders
      end

      def financial_goals
        current_user.goals
                    .where('due_date >= ?', Date.current)
                    .limit(3)
                    .map do |goal|
          {
            id: goal.id,
            title: goal.title,
            target_amount: goal.target_amount,
            progress: goal.progress,
            due_date: goal.due_date
          }
        end
      end

      def christian_expenses
        current_user.transactions
                    .expense
                    .joins(:category)
                    .where(date: Date.current.beginning_of_month..Date.current.end_of_month)
                    .where(categories: {
                      name: ['Dízimo', 'Ofertas', 'Missões', 'Literatura cristã']
                    })
                    .group('categories.name')
                    .sum(:amount)
      end
    end
  end
end

# app/controllers/api/v1/verses_controller.rb
module Api
  module V1
    class VersesController < Api::V1::BaseController
      skip_before_action :authenticate_user!, only: [:daily]

      def daily
        verse = BiblicalReference.daily_verse

        if verse
          render json: {
            verse: {
              id: verse.id,
              reference: verse.verse_reference,
              text: verse.verse_text,
              topic: verse.topic
            }
          }
        else
          render json: { message: 'Nenhum versículo disponível' }, status: :not_found
        end
      end

      def by_topic
        verses = BiblicalReference.by_topic(params[:topic])

        render json: {
          verses: verses.map do |verse|
            {
              id: verse.id,
              reference: verse.verse_reference,
              text: verse.verse_text,
              topic: verse.topic
            }
          end
        }
      end

      def random
        verse = BiblicalReference.random.first

        if verse
          render json: {
            verse: {
              id: verse.id,
              reference: verse.verse_reference,
              text: verse.verse_text,
              topic: verse.topic
            }
          }
        else
          render json: { message: 'Nenhum versículo disponível' }, status: :not_found
        end
      end
    end
  end
end