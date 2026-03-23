package com.example.order_service.service;

import com.example.order_service.dto.*;
import com.example.order_service.entity.*;
import com.example.order_service.feignclient.ProductFeignClient;
import com.example.order_service.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ProductFeignClient productClient;

    public Order createOrder(OrderRequestDTO request) {

        Order order = new Order();
        List<OrderItem> items = new ArrayList<>();

        double totalPrice = 0;

        for (OrderItemDTO dto : request.getItems()) {

            ProductDTO product = productClient.getProductById(dto.getProductId());

            OrderItem item = new OrderItem();
            item.setProductId(dto.getProductId());
            item.setQuantity(dto.getQuantity());
            item.setPrice(product.getPrice());
            item.setOrder(order);

            totalPrice += product.getPrice() * dto.getQuantity();

            items.add(item);
        }

        order.setItems(items);
        order.setTotalPrice(totalPrice);

        return orderRepository.save(order);
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public Order getOrder(Long id) {
        return orderRepository.findById(id).orElseThrow();
    }

    public void deleteOrder(Long id) {
        orderRepository.deleteById(id);
    }
}