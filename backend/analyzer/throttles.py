from rest_framework.throttling import UserRateThrottle


class AnalyzerRateThrottle(UserRateThrottle):

    scope = "analyzer"

    rate = "5/min"
