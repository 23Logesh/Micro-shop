package com.example.order_service.dto;

import lombok.Data;
import java.util.List;

@Data
public class OrderRequestDTO {

    private List<OrderItemDTO> items;
}