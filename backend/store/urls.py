from django.urls import path
from . import views

urlpatterns = [
    # Session
    path('api/session/', views.api_session, name='api_session'),
    path('api/customers/', views.api_customers, name='api_customers'),
    path('api/login/', views.api_login, name='api_login'),
    path('api/register/', views.api_register, name='api_register'),
    path('api/logout/', views.api_logout, name='api_logout'),

    # Customer
    path('api/products/', views.api_products, name='api_products'),
    path('api/cart/', views.api_cart, name='api_cart'),
    path('api/cart/add/', views.api_cart_add, name='api_cart_add'),
    path('api/cart/update/', views.api_cart_update, name='api_cart_update'),
    path('api/cart/remove/', views.api_cart_remove, name='api_cart_remove'),
    path('api/cart/clear/', views.api_cart_clear, name='api_cart_clear'),
    path('api/checkout/', views.api_checkout, name='api_checkout'),
    path('api/orders/', views.api_orders, name='api_orders'),

    # Manager
    path('api/manager/product/add/', views.api_manager_add_product, name='api_manager_add_product'),
    path('api/manager/product/stock/', views.api_manager_update_stock, name='api_manager_update_stock'),
    path('api/manager/product/delete/', views.api_manager_delete_product, name='api_manager_delete_product'),
    path('api/manager/orders/', views.api_manager_orders, name='api_manager_orders'),
    path('api/manager/order/status/', views.api_manager_update_order_status, name='api_manager_update_order_status'),
]
