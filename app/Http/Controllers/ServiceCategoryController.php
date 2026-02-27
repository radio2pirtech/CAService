<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class ServiceCategoryController extends Controller
{
    public function index()
    {
        $categories = \App\Models\ServiceCategory::with('services')->get();
        
        return response()->json([
            'success' => true,
            'data' => $categories->map(function ($category) {
                return [
                    'id' => $category->id,
                    'category' => $category->name,
                    'slug' => $category->slug,
                    'icon' => $category->icon,
                    'description' => $category->description,
                    'services' => $category->services->map(function ($service) {
                        return [
                            'id'                   => $service->id,
                            'name'                 => $service->name,
                            'slug'                 => $service->slug,
                            'short_description'    => $service->short_description,
                            'description'          => $service->long_description ?: $service->description,
                            'price'                => $service->price,
                            'pricing_plans'        => $service->pricing_plans,
                            'faqs'                 => $service->faqs,
                            'required_documents_list' => $service->required_documents_list,
                            'link'                 => $service->link,
                        ];
                    })
                ];
            })
        ]);
    }
}
