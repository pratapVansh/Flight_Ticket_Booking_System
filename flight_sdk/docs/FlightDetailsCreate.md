# FlightDetailsCreate


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**origin** | **str** |  | 
**destination** | **str** |  | 
**departure_at** | **datetime** |  | 
**arrival_at** | **datetime** |  | 
**fare** | **int** | Rupees | 

## Example

```python
from flight_sdk.models.flight_details_create import FlightDetailsCreate

# TODO update the JSON string below
json = "{}"
# create an instance of FlightDetailsCreate from a JSON string
flight_details_create_instance = FlightDetailsCreate.from_json(json)
# print the JSON string representation of the object
print(FlightDetailsCreate.to_json())

# convert the object into a dict
flight_details_create_dict = flight_details_create_instance.to_dict()
# create an instance of FlightDetailsCreate from a dict
flight_details_create_from_dict = FlightDetailsCreate.from_dict(flight_details_create_dict)
```
[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)


