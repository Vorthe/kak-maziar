<?php

namespace App\Http\Controllers;

use App\Models\Podcast;

class PodcastController extends Controller
{
    /**
     * Return all podcasts.
     */
    public function index()
    {
        return Podcast::all();
    }
}