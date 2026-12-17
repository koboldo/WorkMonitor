import { Component, OnDestroy, Injectable } from '@angular/core';
import { Subscription } from 'rxjs';
import { ToastMessageOptions } from 'primeng/api';
import { MessageService } from 'primeng/api';

import { AlertService, AuthenticationService } from '../_services/index';
import { User } from '../_models/user';

@Component({
    selector: 'alert',
    templateUrl: 'alert.component.html',
    standalone: false
})
@Injectable({
  providedIn: 'root'
})
export class AlertComponent implements OnDestroy {
    private subscription: Subscription;
    private subLogin: Subscription;

    lastMessage: ToastMessageOptions[] = [];
    constructor(private alertService: AlertService, private authService: AuthenticationService, private messageService: MessageService) {
        // subscribe to alert messages
        this.subscription = alertService.getMessage().subscribe(message => this.handleMessage(message));
        this.subLogin = this.authService.userAsObs.subscribe(user => this.clean(user));
    }

    ngOnDestroy(): void {
        // unsubscribe on destroy to prevent memory leaks
        this.subscription.unsubscribe();
        this.subLogin.unsubscribe();
        this.clean(null);
    }

    public clean(user: User):void {
        console.log("Cleaning message cause user has changed!" + JSON.stringify(user));
        this.lastMessage = [];
    }

    private handleMessage(message: ToastMessageOptions):void {
        if (message !== undefined) {

            console.log("toast: " + JSON.stringify(message));
            this.lastMessage.push(message);
            message.life = 10000;
            this.messageService.add(message);
        }
        else {
            this.lastMessage = [];
        }
 
    }

}