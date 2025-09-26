# Estrutura Backend Rails API

## Models (copiados do projeto original)
- User (com autenticação JWT)
- Transaction (com campos de dízimo)
- Category (categorias cristãs)
- BiblicalReference (versículos)
- SpiritualReminder (lembretes)
- Goal (metas financeiras)

## Controllers API

### Base Controller
```ruby
class Api::V1::BaseController < ActionController::API
  before_action :authenticate_user!
end
```

### Authentication Controller
```ruby
class Api::V1::AuthController < ActionController::API
  # POST /api/v1/auth/register
  # POST /api/v1/auth/login
  # POST /api/v1/auth/refresh
end
```

### Transactions Controller
```ruby
class Api::V1::TransactionsController < Api::V1::BaseController
  # GET /api/v1/transactions
  # POST /api/v1/transactions
  # GET /api/v1/transactions/tithes
  # GET /api/v1/transactions/analytics
end
```

### Dashboard Controller
```ruby
class Api::V1::DashboardController < Api::V1::BaseController
  # GET /api/v1/dashboard
  # GET /api/v1/dashboard/monthly-report
  # GET /api/v1/dashboard/christian-metrics
end
```

### Verses Controller
```ruby
class Api::V1::VersesController < Api::V1::BaseController
  # GET /api/v1/verses/daily
  # GET /api/v1/verses/topic/:topic
  # GET /api/v1/verses/random
end
```

## Configurações Importantes

### CORS (config/initializers/cors.rb)
```ruby
Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allow do
    origins '*' # Em produção, especificar domínios
    resource '*',
      headers: :any,
      methods: [:get, :post, :put, :patch, :delete, :options, :head],
      expose: ['Authorization']
  end
end
```

### JWT Configuration
```ruby
# config/initializers/jwt.rb
JWT_SECRET = Rails.application.credentials.secret_key_base
```

## Serializers

Usando jsonapi-serializer para respostas consistentes:

```ruby
class TransactionSerializer
  include JSONAPI::Serializer
  attributes :id, :title, :amount, :date, :transaction_type,
             :is_tithe, :tithe_percentage, :church_name,
             :offering_type, :notes

  belongs_to :category
  belongs_to :user
end
```