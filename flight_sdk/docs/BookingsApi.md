# flight_sdk.BookingsApi

All URIs are relative to *http://localhost:8000*

Method | HTTP request | Description
------------- | ------------- | -------------
[**cancel_booking**](BookingsApi.md#cancel_booking) | **DELETE** /bookings/{id} | Cancel Booking


# **cancel_booking**
> cancel_booking(id)

Cancel Booking

### Example


```python
import flight_sdk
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
    api_instance = flight_sdk.BookingsApi(api_client)
    id = 56 # int | 

    try:
        # Cancel Booking
        api_instance.cancel_booking(id)
    except Exception as e:
        print("Exception when calling BookingsApi->cancel_booking: %s\n" % e)
```



### Parameters


Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **int**|  | 

### Return type

void (empty response body)

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

### HTTP response details

| Status code | Description | Response headers |
|-------------|-------------|------------------|
**204** | Successful Response |  -  |
**422** | Unprocessable Content |  -  |
**500** | Internal Server Error |  -  |
**503** | Service Unavailable |  -  |
**404** | Not Found |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

