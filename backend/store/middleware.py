class CorsMiddleware:
    """
    Custom CORS middleware for development.
    Allows cross-origin requests from the separated frontend.
    """
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        response['Access-Control-Allow-Origin'] = 'http://localhost:5500'
        response['Access-Control-Allow-Methods'] = 'GET, POST,DELETE,OPTIONS'
        response['Access-Control-Allow-Headers'] = 'Content-Type, X-CSRFToken'
        response['Access-Control-Allow-Credentials'] = 'true'
        if request.method == 'OPTIONS':
            response.status_code = 200
        return response
