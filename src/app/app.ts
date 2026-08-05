import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './features/photo-library/shell/header/header';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
