# flight_sdk.FlightsApi

All URIs are relative to *http://localhost:8000*

Method | HTTP request | Description
------------- | ------------- | -------------
[**book_flight**](FlightsApi.md#book_flight) | **POST** /flights/{id}/book | Book Flight
[**create_flight**](FlightsApi.md#create_flight) | **POST** /flights/ | Create Flight
[**list_flights**](FlightsApi.md#list_flights) | **GET** /flights/ | List Flights


# **book_flight**
> BookingRead book_flight(id, booking_create)

Book Flight

### Example


```python
import flight_sdk
from flight_sdk.models.booking_create import BookingCreate
from flight_sdk.models.booking_read import BookingRead
from flight_sdk.rest import ApiException
from pprint import pprint

# Defining the host is optional and defaults to http://localhost:8000
# See configuration.py for a list of all supported configuration parameters.
configuration = flight_sdk.Configuration(
    host = "http://localhost:8000"
)


# Enter a context with an instance of the API client
with flight_sdk.ApiClient(configuration) as api_client:
    # Create an instance of the API class
    api_instance = flight_sdk.FlightsApi(api_client)
    id = 56 # int | 
    booking_create = flight_sdk.BookingCreate() # BookingCreate | 

    try:
        # Book Flight
        api_response = api_instance.book_flight(id, booking_create)
        print("The response of FlightsApi->book_flight:\n")
        pprint(api_response)
    except Exception as e:
        print("Exception when calling FlightsApi->book_flight: %s\n" % e)
```



### Parameters


Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **int**|  | 
 **booking_create** | [**BookingCreate**](BookingCreate.md)|  | 

### Return type

[**BookingRead**](BookingRead.md)

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

### HTTP response details

| Status code | Description | Response headers |
|-------------|-------------|------------------|
**201** | Successful Response |  -  |
**422** | Unprocessable Content |  -  |
**500** | Internal Server Error |  -  |
**503** | Service Unavailable |  -  |
**404** | Not Found |  -  |
**409** | Conflict |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **create_flight**
> FlightRead create_flight(flight_create)

Create Flight

### Example


```python
import flight_sdk
from flight_sdk.models.flight_create import FlightCreate
from flight_sdk.models.flight_read import FlightRead
from flight_sdk.rest import ApiException
from pprint import pprint

# Defining the host is optional and defaults to http://localhost:8000
# See configuration.py for a list of all supported configuration parameters.
configuration = flight_sdk.Configuration(
    host = "http://localhost:8000"
)


# Enter a context with an instance of the API client
with flight_sdk.ApiClient(configuration) as api_client:
    # Create an instance of the API class
    api_instance = flight_sdk.FlightsApi(api_client)
    flight_create = flight_sdk.FlightCreate() # FlightCreate | 

    try:
        # Create Flight
        api_response = api_instance.create_flight(flight_create)
        print("The response of FlightsApi->create_flight:\n")
        pprint(api_response)
    except Exception as e:
        print("Exception when calling FlightsApi->create_flight: %s\n" % e)
```



### Parameters


Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **flight_create** | [**FlightCreate**](FlightCreate.md)|  | 

### Return type

[**FlightRead**](FlightRead.md)

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

### HTTP response details

| Status code | Description | Response headers |
|-------------|-------------|------------------|
**201** | Successful Response |  -  |
**422** | Unprocessable Content |  -  |
**500** | Internal Server Error |  -  |
**503** | Service Unavailable |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **list_flights**
> List[FlightRead] list_flights(code=code)

List Flights

### Example


```python
import flight_sdk
from flight_sdk.models.flight_read import FlightRead
from flight_sdk.rest import ApiException
from pprint import pprint

# Defining the host is optional and defaults to http://localhost:8000
# See configuration.py for a list of all supported configuration parameters.
configuration = flight_sdk.Configuration(
    host = "http://localhost:8000"
)


# Enter a context with an instance of the API client
with flight_sdk.ApiClient(configuration) as api_client:
    # Create an instance of the API class
    api_instance = flight_sdk.FlightsApi(api_client)
    code = 'code_example' # str | Part of a flight code. Upper and lower case match. (optional)

    try:
        # List Flights
        api_response = api_instance.list_flights(code=code)
        print("The response of FlightsApi->list_flights:\n")
        pprint(api_response)
    except Exception as e:
        print("Exception when calling FlightsApi->list_flights: %s\n" % e)
```



### Parameters


Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **code** | **str**| Part of a flight code. Upper and lower case match. | [optional] 

### Return type

[**List[FlightRead]**](FlightRead.md)

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

### HTTP response details

| Status code | Description | Response headers |
|-------------|-------------|------------------|
**200** | Successful Response |  -  |
**422** | Unprocessable Content |  -  |
**500** | Internal Server Error |  -  |
**503** | Service Unavailable |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

