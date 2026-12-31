# BookingRead


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **int** |  | 
**flight_id** | **int** |  | 
**passenger_name** | **str** |  | 
**seat_number** | **str** |  | 

## Example

```python
from flight_sdk.models.booking_read import BookingRead

# TODO update the JSON string below
json = "{}"
# create an instance of BookingRead from a JSON string
booking_read_instance = BookingRead.from_json(json)
# print the JSON string representation of the object
print(BookingRead.to_json())

# convert the object into a dict
booking_read_dict = booking_read_instance.to_dict()
# create an instance of BookingRead from a dict
booking_read_from_dict = BookingRead.from_dict(booking_read_dict)
```
[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)


