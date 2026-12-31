# FlightDetailsRead


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**origin** | **str** |  | 
**origin_code** | **str** |  | 
**destination** | **str** |  | 
**destination_code** | **str** |  | 
**departure_at** | **datetime** |  | 
**arrival_at** | **datetime** |  | 
**fare** | **int** |  | 

## Example

```python
from flight_sdk.models.flight_details_read import FlightDetailsRead

# TODO update the JSON string below
json = "{}"
# create an instance of FlightDetailsRead from a JSON string
flight_details_read_instance = FlightDetailsRead.from_json(json)
# print the JSON string representation of the object
print(FlightDetailsRead.to_json())

# convert the object into a dict
flight_details_read_dict = flight_details_read_instance.to_dict()
# create an instance of FlightDetailsRead from a dict
flight_details_read_from_dict = FlightDetailsRead.from_dict(flight_details_read_dict)
```
[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)


